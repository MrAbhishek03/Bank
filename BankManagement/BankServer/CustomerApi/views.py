from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.db.models import Q
from Api.models import User, Account, Card, Transaction, Loan
from .Serializers import CustomerSerializer, AccountSerializer, LoanRequestSerializer, LoanAmmountSerializer


class CustomerProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        accounts = user.accounts.filter(status="ACTIVE")  # get all accounts
        # active_accounts = user.accounts.filter(status="ACTIVE")
        profile_data = {
            "full_name": user.full_name,
            "email": user.email,
            "phone_number": user.phone_number,
            "date_of_birth": user.date_of_birth,
            "national_id": user.national_id,
            "accounts": AccountSerializer(accounts, many=True).data
        }

        return Response(profile_data, status=status.HTTP_200_OK)


class LoanRequestView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = LoanRequestSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():
            serializer.save()
            return Response({
                "message": "Loan request submitted successfully",
                "loan": serializer.data
            }, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CustomerAllAccountCardDetails(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        accounts = user.accounts.all()
        account_data = []
        for account in accounts:
            print(accounts)
            # cards = account.cards.all()

            # card_data = [{
            #     "card_type": card.card_type,
            #     "card_number": card.card_number,
            #     "expiry_date": card.expiry_date,
            #     "is_active": card.is_active
            # } for card in cards]
            account_data.append({
                "account_number": account.account_number,
                "account_type": account.account_type,
                "balance": account.balance,
                'user': user
                # "cards": card_data
            })
        return Response({"accounts": account_data}, status=status.HTTP_200_OK)


class CustomerAllTransactionsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        accounts = user.accounts.all()
        transactions_data = []
        for account in accounts:
            transactions = (Transaction.objects.filter(Q(sender_account=account) | Q(receiver_account=account)).order_by('-date')
                            )
            # print(transactions)
            for transaction in transactions:
                print(transaction)

                transactions_data.append({
                    # "sender_account": transaction.sender_account,
                    # "receiver_account": transaction.receiver_account,

                    "transaction_type": transaction.transaction_type,
                    "amount": transaction.amount,
                    "method": transaction.method,
                    "date": transaction.date,
                    "reference_id": transaction.reference_id
                })
        return Response({"transactions": transactions_data}, status=status.HTTP_200_OK)


class LoanAmountVeiw(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        accounts = user.accounts.all()
        loans = Loan.objects.filter(account__in=accounts)
        serializer = LoanAmmountSerializer(loans, many=True)

        return Response(serializer.data, status=status.HTTP_202_ACCEPTED)
