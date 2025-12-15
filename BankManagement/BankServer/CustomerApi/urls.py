from django.urls import path
from .views import CustomerProfileView,CustomerAllAccountCardDetails,CustomerAllTransactionsView,LoanRequestView,LoanAmountVeiw



urlpatterns = [
    path('profile/', CustomerProfileView.as_view(), name='customer-profile'),
    path('accounts-cards/', CustomerAllAccountCardDetails.as_view(), name='customer-accounts-cards'),
    path('transactions/', CustomerAllTransactionsView.as_view(), name='customer-transactions'),
    path('loan-request/', LoanRequestView.as_view(), name='Loan-Request'),
    path('loan-amount/', LoanAmountVeiw.as_view(), name='Loan_Amount'),

    # Define your customer-related API endpoints here   
]



# http GET http://127.0.0.1:8000/customer/profile/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY0NTI0NzY3LCJpYXQiOjE3NjQ0MzgzNjcsImp0aSI6ImE0Nzk1OGE3MjM4MDRmMTNiOWFjZjFjNzRiNThkNTA2IiwidXNlcl9pZCI6IjQiLCJlbWFpbCI6InNoaXZhQHRlc3QuY29tIiwicm9sZSI6IkNVU1RPTUVSIiwibmFtZSI6IlNoaXZhIn0.SaGvjSsP_yOrzEM6Omhsg4AIHIvqZHhaYGq6LIuh6bU"
# http GET http://127.0.0.1:8000/customer/accounts-cards/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY0NTI0NzY3LCJpYXQiOjE3NjQ0MzgzNjcsImp0aSI6ImE0Nzk1OGE3MjM4MDRmMTNiOWFjZjFjNzRiNThkNTA2IiwidXNlcl9pZCI6IjQiLCJlbWFpbCI6InNoaXZhQHRlc3QuY29tIiwicm9sZSI6IkNVU1RPTUVSIiwibmFtZSI6IlNoaXZhIn0.SaGvjSsP_yOrzEM6Omhsg4AIHIvqZHhaYGq6LIuh6bU"
# http POST http://127.0.0.1:8000/customer/loan-request/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY0NTI0NzY3LCJpYXQiOjE3NjQ0MzgzNjcsImp0aSI6ImE0Nzk1OGE3MjM4MDRmMTNiOWFjZjFjNzRiNThkNTA2IiwidXNlcl9pZCI6IjQiLCJlbWFpbCI6InNoaXZhQHRlc3QuY29tIiwicm9sZSI6IkNVU1RPTUVSIiwibmFtZSI6IlNoaXZhIn0.SaGvjSsP_yOrzEM6Omhsg4AIHIvqZHhaYGq6LIuh6bU"
# http POST http://127.0.0.1:8000/customer/loan-request/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY0NTI0NzY3LCJpYXQiOjE3NjQ0MzgzNjcsImp0aSI6ImE0Nzk1OGE3MjM4MDRmMTNiOWFjZjFjNzRiNThkNTA2IiwidXNlcl9pZCI6IjQiLCJlbWFpbCI6InNoaXZhQHRlc3QuY29tIiwicm9sZSI6IkNVU1RPTUVSIiwibmFtZSI6IlNoaXZhIn0.SaGvjSsP_yOrzEM6Omhsg4AIHIvqZHhaYGq6LIuh6bU" loan_type="Home Loan" principal_amount:=50000 interest_rate:=7.2 start_date="2025-01-25" end_date="2030-12-31"
# http GET http://127.0.0.1:8000/customer/loan-amount/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY0NTI0NzY3LCJpYXQiOjE3NjQ0MzgzNjcsImp0aSI6ImE0Nzk1OGE3MjM4MDRmMTNiOWFjZjFjNzRiNThkNTA2IiwidXNlcl9pZCI6IjQiLCJlbWFpbCI6InNoaXZhQHRlc3QuY29tIiwicm9sZSI6IkNVU1RPTUVSIiwibmFtZSI6IlNoaXZhIn0.SaGvjSsP_yOrzEM6Omhsg4AIHIvqZHhaYGq6LIuh6bU"
# http GET http://127.0.0.1:8000/customer/transactions/ "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzY0MjYzNDU1LCJpYXQiOjE3NjQxNzcwNTUsImp0aSI6IjYzYWM4ODY3NDNmMjRkZWE4NDNjNjg3N2Q0OThiMTcxIiwidXNlcl9pZCI6IjIiLCJlbWFpbCI6ImFydXNoQHRlc3QuY29tIiwicm9sZSI6IlRFTExFUiIsIm5hbWUiOiJBcnVzaCJ9.twUH21LkbrjekmH5mGR0Ol-tYf8lQ49oX-PDKaefRyU"
