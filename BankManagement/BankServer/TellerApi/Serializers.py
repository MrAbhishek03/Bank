from rest_framework import serializers
from Api.models import User,Account,Address,BankBranch,Transaction
from django.db import transaction 

class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ( 'email', 'password', 'full_name', 'phone_number', 'date_of_birth', 'national_id')

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value
    
    def validate_national_id(self, value):
        if User.objects.filter(national_id=value).exists():
            raise serializers.ValidationError("This national ID is already used.")
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ['street', 'city', 'state', 'postal_code', 'country']


class AccountSerializer(serializers.ModelSerializer):
    user = UserCreateSerializer()
    address = AddressSerializer(write_only=True)
    branch = serializers.PrimaryKeyRelatedField(
        queryset=BankBranch.objects.all()
    )

    class Meta:
        model = Account
        fields = [
            'address', 'account_number', 'user', 'branch', 'account_type', 'balance'
        ]
        read_only_fields = []

    
    

    def validate_account_number(self, value):
        if Account.objects.filter(account_number=value).exists():
            raise serializers.ValidationError("Account number already exists.")
        return value

    def validate_balance(self, value):
        if value < 500:
            raise serializers.ValidationError("Minimum opening balance is 500.")
        return value

    def validate(self, data):
        if data.get('account_type') == 'FD' and data.get('balance', 0) < 1000:
            raise serializers.ValidationError(
                "FD accounts require minimum balance of 1000."
            )
        return data

    # def create(self, validated_data):
    #     user_data = validated_data.pop('user')
    #     address_data = validated_data.pop('address')

    #     # 1) create user (uses UserCreateSerializer.create behaviour)
    #     user_serializer = UserCreateSerializer(data=user_data)
    #     user_serializer.is_valid(raise_exception=True)
    #     user = user_serializer.save()

    #     # 2) create address
    #     address = Address.objects.create(**address_data)

    #     # 3) create account linked to user & address
    #     account = Account.objects.create(user=user, address=address, **validated_data)
    #     return account
    def create(self, validated_data):
        user_data = validated_data.pop('user')
        address_data = validated_data.pop('address')

        # 1. Create user
        user = UserCreateSerializer().create(user_data)

        # 2. Create address linked to user
        Address.objects.create(user=user, **address_data)

        # 3. Create account linked to user
        account = Account.objects.create(user=user, **validated_data)

        return account


class WithdrawAmountSerializer(serializers.Serializer):
    account_number = serializers.CharField(max_length=20)
    name = serializers.CharField(max_length=50)
    amount = serializers.DecimalField(max_digits=15, decimal_places=2)

    def validate_account_number(self, value):
        """Check that the provided account number exists."""
        if not Account.objects.filter(account_number=value, status="ACTIVE").exists():
            raise serializers.ValidationError("Account is closed or does not exist.")
        return value

    def validate_amount(self, value):
        """Ensure minimum withdrawal amount is 100."""
        if value < 100:
            raise serializers.ValidationError("You cannot withdraw less than 100 rupees.")
        return value
        

    def validate(self, data):
        """Check account balance and name before allowing withdrawal."""
        account = Account.objects.get(account_number=data['account_number'])

        # Ensure account holder name matches
        if account.user.full_name.lower() != data['name'].lower():
            raise serializers.ValidationError("Account holder name does not match.")

        # Ensure sufficient balance (keeping minimum ₹500)
        if account.balance < (data['amount'] + 500):
            raise serializers.ValidationError("Insufficient balance. You must maintain a minimum of ₹500.")
        if data['amount'] > 50000:
            raise serializers.ValidationError("You can withdraw maximum ₹50000 at a time.")
            

        data['account'] = account
        return data

    def save(self, **kwargs):
        """Perform the withdrawal and record transaction."""
        account = self.validated_data['account']
        withdraw_amount = self.validated_data['amount']

        # ✅ Correct usage of atomic block
        with transaction.atomic():
            # Deduct amount
            account.balance -= withdraw_amount
            account.save()

            # Record transaction
            Transaction.objects.create(
                sender_account=account,
                receiver_account=None,
                transaction_type='WITHDRAW',
                method='CASH',
                amount=withdraw_amount,
                balance_after=account.balance,
            )

        return account


class DepositAmountSerializer(serializers.Serializer):
    account_number = serializers.CharField(max_length=20)
    name = serializers.CharField(max_length=50)
    amount = serializers.DecimalField(max_digits=15, decimal_places=2)

    def validate_account_number(self, value):
        """Check that the provided account number exists."""
        if not Account.objects.filter(account_number=value, status="ACTIVE").exists():
            raise serializers.ValidationError("Account is closed or does not exist.")
        return value

    def validate_amount(self, value):
        """Ensure minimum deposit amount is 100."""
        if value < 100:
            raise serializers.ValidationError("You cannot deposit less than 100 rupees.")
        return value

    def validate(self, data):
        """Ensure account holder name matches."""
        account = Account.objects.get(account_number=data['account_number'])

        if account.user.full_name.lower() != data['name'].lower():
            raise serializers.ValidationError("Account holder name does not match.")

        data['account'] = account
        return data

    def save(self, **kwargs):
        """Perform the deposit and record transaction."""
        account = self.validated_data['account']
        deposit_amount = self.validated_data['amount']

        with transaction.atomic():
            # Add money
            account.balance += deposit_amount
            account.save()

            # Record transaction
            Transaction.objects.create(
                sender_account=None,
                receiver_account=account,
                transaction_type='DEPOSIT',
                method='CASH',
                amount=deposit_amount,
                balance_after=account.balance,
            )

        return account
    


class TransferAmountSerializer(serializers.Serializer):
    sender_account = serializers.CharField(max_length=20)
    receiver_account = serializers.CharField(max_length=20)
    amount = serializers.DecimalField(max_digits=15, decimal_places=2)

    def validate_sender_account(self, value):
        """Check that the provided account number exists."""
        if not Account.objects.filter(account_number=value, status="ACTIVE").exists():
            raise serializers.ValidationError("Sender Account is closed or does not exist.")
        return value
    
    def validate_receiver_account(self, value):
        """Check that the provided account number exists."""
        if not Account.objects.filter(account_number=value, status="ACTIVE").exists():
            raise serializers.ValidationError("Receiver Account is closed or does not exist.")
        return value

    def validate_amount(self, value):
        """Ensure minimum deposit amount is 1000."""
        if value < 1000:
            raise serializers.ValidationError("You cannot deposit less than 1000 rupees.")
        return value
    
    def validate(self, data):
        """Check account balance before allowing transfer."""
        sender_account = Account.objects.get(account_number=data['sender_account'])
        receiver_account = Account.objects.get(account_number=data['receiver_account'])

        # Ensure sufficient balance (keeping minimum ₹500)
        if sender_account.balance < (data['amount'] + 500):
            raise serializers.ValidationError("Insufficient balance in sender account. You must maintain a minimum of ₹500.")
        if sender_account.account_number == receiver_account.account_number:
            raise serializers.ValidationError("Sender and Receiver accounts cannot be the same.")
            

        data['sender_account'] = sender_account
        data['receiver_account'] = receiver_account
        return data


    def save(self, **kwargs):
        """Perform the Transfer and record transaction."""
        sender_account = self.validated_data['sender_account']
        receiver_account = self.validated_data['receiver_account']

        Transfer_amount = self.validated_data['amount']

        with transaction.atomic():
            # Add money
            sender_account.balance -= Transfer_amount
            sender_account.save()

            receiver_account.balance += Transfer_amount
            receiver_account.save()

            # Record transaction
            transaction_record = Transaction.objects.create(
            sender_account=sender_account,
            receiver_account=receiver_account,
            transaction_type='TRANSFER',
            method='ONLINE',  # or 'CASH' depending on your logic
            amount=Transfer_amount,
            balance_after=sender_account.balance,  # sender’s post-transfer balance
        ) 
        return transaction_record
    

class TransactionSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = [
            'reference_id',
            'transaction_type',
            'amount',
            'sender_account',
            'receiver_account',
            'method',
            'balance_after',
            'date',
        ]


class AccountInquirySerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    national_id = serializers.CharField(source='user.national_id', read_only=True)
    phone_number = serializers.CharField(source='user.phone_number', read_only=True)
    branch_name = serializers.CharField(source='branch.name', read_only=True)
    recent_transactions = serializers.SerializerMethodField()

    class Meta:
        model = Account
        fields = [
            'account_number',
            'user_name',
            'email',
            'national_id',
            'phone_number',
            'account_type',
            'branch_name',
            'balance',
            'recent_transactions',
        ]

    def get_recent_transactions(self, obj):
        """
        Fetch last 5 transactions where this account was either sender or receiver.
        """
        transactions = Transaction.objects.filter(
            serializers.models.Q(sender_account=obj) | serializers.models.Q(receiver_account=obj)
        ).order_by('-transaction_id')[:5]

        return TransactionSummarySerializer(transactions, many=True).data
    

class AccountDetailsSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    
    class Meta:
        model = Account
        fields=["account_number","balance","user_name","user_email"]


class BankBranchSerializer(serializers.ModelSerializer):
    class Meta:
        model = BankBranch
        # fields = "__all__"
        exclude = ["manager_name"] 
