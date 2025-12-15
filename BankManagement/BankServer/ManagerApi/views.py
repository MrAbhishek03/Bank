from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .Serializers import AllUserProfileSerializer, ManagerLoanApprovalSerializer,UserProfileEdidSerializer,AddressUpdateSerializer,AccountUpdateSerializer,LoanDetailSerializer,AllUserProfileSerializer,CompleteUserDetailsSerializer
from Api.models import Loan, User,Account
# Create your views here.

 

class LoanApprovalAPIView(APIView):
    permission_classes = [IsAuthenticated]  # or just IsAuthenticated if you prefer

    def post(self, request):
        print(request.user, "=====================", request.data)
        serializer = ManagerLoanApprovalSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Loan status updated successfully."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AllUserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        users = User.objects.all().exclude(id=request.user.id)
        serializer = AllUserProfileSerializer(users, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

class UserProfileEditAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, *args, **kwargs):
        email = request.data.get('email')
        if not email:
            return Response({"error": "Email is required to identify the user."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user_to_update = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = UserProfileEdidSerializer(user_to_update, data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "User details updated successfully."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

class UpdateAddressAPIView(APIView):
    permission_classes = [IsAuthenticated]
    """Manager updates address for a user using email"""

    def put(self, request):
        serializer = AddressUpdateSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user_instance = serializer.validated_data['user_instance']
            # check if address exists
            address = getattr(user_instance, 'address', None)
            if address:
                serializer.update(address, serializer.validated_data)
                msg = "Address updated successfully."
            else:
                serializer.create(serializer.validated_data)
                msg = "Address created successfully."
            return Response({"message": msg}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

class UpdateAccountAPIView(APIView):
    permission_classes = [IsAuthenticated]
    """Manager updates account details for a user using account number"""
    
    def put(self, request):
        serializer = AccountUpdateSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            account_number = serializer.validated_data['account_number']
            try:
                account_instance = Account.objects.get(account_number=account_number)
            except Account.DoesNotExist:
                return Response({"error": "Account not found."}, status=status.HTTP_404_NOT_FOUND)

            serializer.update(account_instance, serializer.validated_data)
            return Response({"message": "Account details updated successfully."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

class ManagerDashboardAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Example data - replace with actual dashboard data
        dashboard_data = {
            "total_users": User.objects.count(),
            "total_active_user": User.objects.filter(is_active=True).count(),
            "total_loans": Loan.objects.count(),
            "pending_loan_approvals": Loan.objects.filter(status='PENDING').count(),
            # Add more relevant data as needed
        }
        return Response(dashboard_data, status=status.HTTP_200_OK)


class AllLoanDetailsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        loans = Loan.objects.select_related('account__user').all()
        serializer = LoanDetailSerializer(loans, many=True)
        return Response({
            "total_loans": loans.count(),
            "data": serializer.data
        })
       

class UserFullDetailsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, user_id,*args, **kwargs):
        user = (
            User.objects
            .select_related("address")
            .prefetch_related("accounts__loans")
            .filter(id=user_id)
            .first()
        )

        if not user:
            return Response({"error": "User not found"}, status=404)

        serializer = CompleteUserDetailsSerializer(user)
        return Response(serializer.data)