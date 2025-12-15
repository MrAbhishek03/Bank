from rest_framework import serializers
from Api.models import User, Account, Loan


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'full_name', 'email',
                  'phone_number', 'date_of_birth', 'national_id']


class AccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = Account
        fields = [
            "account_number",
            "account_type",
            "balance",
            "created_at",
            "status",
        ]


class LoanRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = Loan
        fields = ['loan_type', 'principal_amount', 'interest_rate', 'start_date', 'end_date']

    def validate(self, data):

        if data.get('principal_amount') < 10000:
            raise serializers.ValidationError(
                "this is very small amount loan We can not provide")
        if data.get('principal_amount') > 500000:
            raise serializers.ValidationError(
                "amount is too much large we can provide")
        return data

    def create(self, validated_data):
        user = self.context['request'].user
        account = Account.objects.filter(user=user).first()
        if not account:
            raise serializers.ValidationError(
                "No account found for this user.")
        validated_data["account"] = account

        return super().create(validated_data)



class LoanAmmountSerializer(serializers.ModelSerializer):
    class Meta:
        model = Loan
        fields = ['loan_type', 'account', 'principal_amount',
                  'interest_rate', 'end_date', 'start_date']
