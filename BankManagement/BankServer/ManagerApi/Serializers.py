from rest_framework import serializers
from Api.models import User, Loan,Address,Account,Transaction
from django.utils import timezone
from django.db import transaction 


class ManagerLoanApprovalSerializer(serializers.Serializer):
    loan_id = serializers.IntegerField()
    interest_rate = serializers.DecimalField(max_digits=5, decimal_places=2,default=15.00) 
    approval_status = serializers.ChoiceField(choices=['APPROVED', 'REJECTED','PENDING','DEFAULTED','ONGOING','PAID'])

    def validate(self, data):
        request = self.context.get('request')
        user = request.user
        print(user)

        if not user.is_authenticated:
            raise serializers.ValidationError("Authentication required.")
        if getattr(user, 'role', None) != 'MANAGER':
            raise serializers.ValidationError("Only managers can approve or reject loans.")

        try:
            loan = Loan.objects.get(loan_id=data['loan_id'])
        except Loan.DoesNotExist:
            raise serializers.ValidationError("Loan with this ID does not exist.")
        
        # if loan.status != 'PENDING':
        #     raise serializers.ValidationError("Only pending loans can be approved or rejected.")

        data['loan_instance'] = loan
        return data

    def save(self, **kwargs):
        request = self.context.get('request')
        user = request.user
        loan = self.validated_data['loan_instance'] 

        with transaction.atomic():
            loan.status = self.validated_data['approval_status']
            loan.interest_rate=self.validated_data['interest_rate']
            loan.approved_by = user
            loan.approval_date = timezone.now()
            loan.save()
        return loan


class UserProfileEdidSerializer(serializers.ModelSerializer):
    role=serializers.ChoiceField( choices=['CUSTOMER','TELLER','MANAGER','AUDITOR','ADMIN'])

    class Meta:
        model=User
        fields=['role','full_name','email','phone_number','date_of_birth','national_id']

    def validate(self,attrs):
        email=attrs.get('email')
        request = self.context.get('request')
        user = request.user
        if getattr(user, 'role', None) != 'MANAGER':
            raise serializers.ValidationError("Only managers are allowed to update user information.")
        
        if not User.objects.filter(email=email).exists():
            raise serializers.ValidationError(f"{email} Not Found ERROR.")
        
        return attrs
    

    def update(self, instance, validated_data):
        """Manager updates the user details"""
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance


class AddressUpdateSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(write_only=True)

    class Meta:
        model = Address
        fields = ['user_email', 'street', 'city', 'state', 'postal_code', 'country']

    def validate(self, attrs):
        """Ensure only managers can update and user exists."""
        request = self.context.get('request')
        user = request.user

        # ✅ only managers can update
        if getattr(user, 'role', None) != 'MANAGER':
            raise serializers.ValidationError("Only managers are allowed to update user addresses.")
        
        # ✅ verify the user to be updated exists
        email = attrs.get('user_email')
        try:
            user_instance = User.objects.get(email=email)
            attrs['user_instance'] = user_instance
        except User.DoesNotExist:
            raise serializers.ValidationError(f"User with email {email} does not exist.")
        
        return attrs

    def update(self, instance, validated_data):
        """Manager updates the user's address"""
        # Remove helper fields
        validated_data.pop('user_email', None)
        validated_data.pop('user_instance', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

    def create(self, validated_data):
        """Create address if not exists"""
        user_instance = validated_data.pop('user_instance')
        validated_data.pop('user_email', None)
        address, created = Address.objects.update_or_create(
            user=user_instance,
            defaults=validated_data
        )
        return address


class AccountUpdateSerializer(serializers.ModelSerializer):
    account_number = serializers.CharField(write_only=True)

    class Meta:
        model = Account
        # Include only the fields that can be updated
        fields = [
            'account_number', 'account_type', 'balance', 'status',
        ]

    def validate(self, attrs):
        """Ensure only managers can update account details."""
        request = self.context.get('request')
        user = request.user

        # Check permission
        if getattr(user, 'role', None) != 'MANAGER':
            raise serializers.ValidationError("Only managers can update account details.")

        # Verify account exists
        account_number = attrs.get('account_number')
        try:
            account_instance = Account.objects.get(account_number=account_number)
            attrs['account_instance'] = account_instance
        except Account.DoesNotExist:
            raise serializers.ValidationError(f"Account with number {account_number} does not exist.")

        return attrs

    def update(self, instance, validated_data):
        """Manager updates the account details"""
        validated_data.pop('account_number', None)
        validated_data.pop('account_instance', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance
    



class LoanDetailSerializer(serializers.ModelSerializer):
    account_number = serializers.CharField(source='account.account_number', read_only=True)
    user_name=serializers.CharField(source='account.user.full_name', read_only=True)
    user_email=serializers.CharField(source='account.user.email', read_only=True)

    class Meta:
        model = Loan
        fields = ['loan_id', 'account', 'principal_amount', 'loan_type', 'interest_rate','start_date','end_date' ,'status', 
                   'approval_date', 'approved_by','account_number',
                    'user_name',
                    'user_email',]


class AllUserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model=User
        fields=['id','role','full_name','email','phone_number','date_of_birth','national_id','is_active']    







class AdressSerializer(serializers.ModelSerializer):
    class Meta:
        model=Address
        fields=['street', 'city', 'state', 'postal_code', 'country']


class LoanSerializer(serializers.ModelSerializer):
    class Meta:
        model=Loan
        fields=['principal_amount', 'loan_type', 'interest_rate','start_date','end_date' ,'status', 
                   'approval_date', 'approved_by']
        
class TransuctionSerializer(serializers.ModelSerializer):
    class Meta:
        model=Transaction
        fields=['transaction_id','sender_account','receiver_account', 'amount', 'transaction_type', 'method']


class AccountSerializer(serializers.ModelSerializer):
    transactions = TransuctionSerializer(source='sent_transactions', many=True, read_only=True)
    loans = LoanSerializer( many=True, read_only=True)
    class Meta:
        model=Account
        fields=['account_number', 'account_type', 'balance', 'status','loans','transactions']



class CompleteUserDetailsSerializer(serializers.ModelSerializer):
    address = AdressSerializer( read_only=True)
    accounts = AccountSerializer(many=True, read_only=True)
      

    class Meta:
        model=User
        fields=['id','role','full_name','email','phone_number','date_of_birth','national_id','is_active',
                'address','accounts']
