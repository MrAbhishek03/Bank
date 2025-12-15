from django.urls import path
from .views import LoanApprovalAPIView,UserProfileEditAPIView,UpdateAddressAPIView,UpdateAccountAPIView,ManagerDashboardAPIView,AllLoanDetailsView,AllUserProfileView,UserFullDetailsAPIView

urlpatterns = [
    path('approve-loan/', LoanApprovalAPIView.as_view(), name='approve_loan'),
    path('edit-user-profile/', UserProfileEditAPIView.as_view(), name='edit_user_profile'),
    path('update-address/', UpdateAddressAPIView.as_view(), name='update_address'),
    path('update-account/', UpdateAccountAPIView.as_view(), name='update_account'),

    path('dashboard/', ManagerDashboardAPIView.as_view(), name='manager_dashboard'),
    path('all-loans/', AllLoanDetailsView.as_view(), name='all_loan_details'),
    path('all-users/', AllUserProfileView.as_view(), name='all_user_profiles'),
    path('complete-user-details/<int:user_id>/', UserFullDetailsAPIView.as_view(), name='complete__user_details'),
    # path('complete-user-details/<int:user_id>/', CompleteUserDetailsSerializer.as_view(), name='complete_user_details'),


]

# http POST http://127.0.0.1:8000/manager/approve-loan/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY0Nzc1ODQzLCJpYXQiOjE3NjQ2ODk0NDMsImp0aSI6ImYwMDRhOTE1YzM2NDRhNzhhZDZmOWRiMTNkMTI1ZDQ5IiwidXNlcl9pZCI6IjMiLCJlbWFpbCI6InNvbnVAdGVzdC5jb20iLCJyb2xlIjoiTUFOQUdFUiIsIm5hbWUiOiJTb251IFByYWphcGF0aSJ9.9ZmlUoHywmAb7mIrsGQi5h_CN_R4rQdujm4GWO0p4vA" loan_id=7 approval_status="PENDING"

# http PUT http://127.0.0.1:8000/manager/edit-user-profile/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzYyMjc2NjIwLCJpYXQiOjE3NjIxOTAyMjAsImp0aSI6IjFlNjg1NDQzOTFjMDQzYWQ5Mzk3YWE4ZWJiOWZlNjRlIiwidXNlcl9pZCI6IjEiLCJlbWFpbCI6ImFiaGlAdGVzdC5jb20iLCJyb2xlIjoiTUFOQUdFUiIsIm5hbWUiOiJBYmhpc2hlayBQcmFqYXBhdGkifQ.d9ug_6CJV4tWu7PlGZBoy_SEz3LGblQ5g2w3z7jGFAI" role="MANAGER" full_name="Sonu Prajapati" email="sonu@test.com" phone_number="9876543215" date_of_birth="2001-05-15" national_id="AB1234567"
# http PUT http://127.0.0.1:8000/manager/update-address/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzYyMzQ4OTI0LCJpYXQiOjE3NjIyNjI1MjQsImp0aSI6IjA2MjMwY2RlODhjNjRjZGU4NjdlMDlhNjc1OTU3N2NkIiwidXNlcl9pZCI6IjEiLCJlbWFpbCI6ImFiaGlAdGVzdC5jb20iLCJyb2xlIjoiTUFOQUdFUiIsIm5hbWUiOiJBYmhpc2hlayBQcmFqYXBhdGkifQ.LiupZrgaLCW4qrT-GbtqPhnio95k6TbMyozdbZ7JKD0" street="243 Ayodhya road lucknow" city="Lucknow" state="UP" postal_code="62704" country="India" user_email="sonu@test.com"
# http PUT http://127.0.0.1:8000/manager/update-account/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzYyMzQ4OTI0LCJpYXQiOjE3NjIyNjI1MjQsImp0aSI6IjA2MjMwY2RlODhjNjRjZGU4NjdlMDlhNjc1OTU3N2NkIiwidXNlcl9pZCI6IjEiLCJlbWFpbCI6ImFiaGlAdGVzdC5jb20iLCJyb2xlIjoiTUFOQUdFUiIsIm5hbWUiOiJBYmhpc2hlayBQcmFqYXBhdGkifQ.LiupZrgaLCW4qrT-GbtqPhnio95k6TbMyozdbZ7JKD0" user_email="sonu@test.com" account_number="3116001700033065" account_type="SAVINGS" status="ACTIVE" balance="25000.00"

# http GET http://127.0.0.1:8000/manager/dashboard/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY0Nzc1ODQzLCJpYXQiOjE3NjQ2ODk0NDMsImp0aSI6ImYwMDRhOTE1YzM2NDRhNzhhZDZmOWRiMTNkMTI1ZDQ5IiwidXNlcl9pZCI6IjMiLCJlbWFpbCI6InNvbnVAdGVzdC5jb20iLCJyb2xlIjoiTUFOQUdFUiIsIm5hbWUiOiJTb251IFByYWphcGF0aSJ9.9ZmlUoHywmAb7mIrsGQi5h_CN_R4rQdujm4GWO0p4vA"
# http GET http://127.0.0.1:8000/manager/all-loans/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY0Nzc1ODQzLCJpYXQiOjE3NjQ2ODk0NDMsImp0aSI6ImYwMDRhOTE1YzM2NDRhNzhhZDZmOWRiMTNkMTI1ZDQ5IiwidXNlcl9pZCI6IjMiLCJlbWFpbCI6InNvbnVAdGVzdC5jb20iLCJyb2xlIjoiTUFOQUdFUiIsIm5hbWUiOiJTb251IFByYWphcGF0aSJ9.9ZmlUoHywmAb7mIrsGQi5h_CN_R4rQdujm4GWO0p4vA"
# http GET http://127.0.0.1:8000/manager/all-users/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY0ODYyMzg1LCJpYXQiOjE3NjQ3NzU5ODUsImp0aSI6IjljMDc5ZWQwMWUxMjQ0ODg4YjI2ZTBjNGQzMjM0ZmM2IiwidXNlcl9pZCI6IjMiLCJlbWFpbCI6InNvbnVAdGVzdC5jb20iLCJyb2xlIjoiTUFOQUdFUiIsIm5hbWUiOiJTb251IFByYWphcGF0aSJ9.cgqeuuXrI5bZKRepdzBdhuWmAlJP7jT378ch4idWcdQ"
# http GET http://127.0.0.1:8000/manager/complete-user-details/2/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY0OTQ2MTYxLCJpYXQiOjE3NjQ4NTk3NjEsImp0aSI6IjAyNGM0YWQ2ZWJmYzQ2NzY5MmZjNDY5NjM1YjI2N2ZmIiwidXNlcl9pZCI6IjMiLCJlbWFpbCI6InNvbnVAdGVzdC5jb20iLCJyb2xlIjoiTUFOQUdFUiIsIm5hbWUiOiJTb251IFByYWphcGF0aSJ9.dZVvCvhx6PEZKclyT77dWvy4UaKU42uUzSyCch5ctT8"