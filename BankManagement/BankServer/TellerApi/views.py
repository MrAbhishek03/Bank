from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from .Serializers import AccountSerializer, WithdrawAmountSerializer, DepositAmountSerializer, AccountInquirySerializer, TransferAmountSerializer, AccountDetailsSerializer, BankBranchSerializer
from Api.permissions import IsTellerOrBranchManager
from Api.models import Account, Account, BankBranch


class AccountCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if request.user.role not in ['TELLER', 'BRANCH_MANAGER']:
            return Response(
                {"detail": "You are not authorized to create accounts."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = AccountSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data, status=status.HTTP_201_CREATED)


class WithdrowAmmountView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if request.user.role not in ['TELLER', 'MANAGER']:
            return Response({"detail": "You are not authorized to create accounts."}, status=403)
        serializer = WithdrawAmountSerializer(data=request.data)
        if serializer.is_valid():
            account = serializer.save()
            return Response({
                "message": "Withdrawal successful",
                "account_number": account.account_number,
                "remaining_balance": account.balance
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DepositAmountView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if request.user.role not in ['TELLER', 'MANAGER']:
            return Response({"detail": "You are not authorized to create accounts."}, status=403)
        serializer = DepositAmountSerializer(data=request.data)
        if serializer.is_valid():
            account = serializer.save()
            return Response({
                "message": "Deposit successful",
                "account_number": account.account_number,
                "remaining_balance": account.balance
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AccountInquiryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, account_number=None):
        account_number = request.query_params.get('account_number')
        # Allow only Teller, Branch Manager, or Account Owner
        allowed_roles = ['TELLER', 'MANAGER']
        is_owner = Account.objects.filter(
            account_number=account_number, user=request.user).exists()
        if request.user.role not in allowed_roles and not is_owner:
            return Response({"detail": "You are not authorized to view this account."}, status=403)

        try:
            account = Account.objects.get(account_number=account_number)
        except Account.DoesNotExist:
            return Response({"detail": "Account not found."}, status=404)

        serializer = AccountInquirySerializer(account)
        return Response(serializer.data, status=200)


class TransferAmountView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = TransferAmountSerializer(data=request.data)
        if serializer.is_valid():
            transaction = serializer.save()
            print(transaction)
            return Response({
                "message": "Transfer successful",
                "transaction_id": transaction.transaction_id,
                "sender_account": transaction.sender_account.account_number,
                "receiver_account": transaction.receiver_account.account_number,
                "amount": transaction.amount,
                "balance_after": transaction.balance_after
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AccountDetailsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != "TELLER":
            print(request.user.role)
            raise ValueError("UnAuthorise user credential")
        account = Account.objects.filter(status="ACTIVE")
        serializer = AccountDetailsSerializer(account, many=True)
        return Response(serializer.data, status=status.HTTP_202_ACCEPTED)


class BankBranchDetailsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != "TELLER" and request.user.role != "MANAGER":
            print(request.user.role)
            raise ValueError("UnAuthorise user credential")
        branch = BankBranch.objects.all()
        serializer = BankBranchSerializer(branch, many=True)
        return Response(serializer.data, status=status.HTTP_202_ACCEPTED)
