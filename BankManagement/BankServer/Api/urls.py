from django.urls import path
from .views import CustomTokenObtainPairView
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.views import TokenVerifyView


urlpatterns = [
    path('token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('token/verify/', TokenVerifyView.as_view(), name='token_verify'),
]
# 8ePeTYGmvMXDq61y9Ldx3GAyg6NwzEKE_Coh2AlBNII
# http POST http://127.0.0.1:8000/api/token/ email='arush@test.com' password='Password@123'
# http POST http://127.0.0.1:8000/api/token/verify/ token='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzYxODM3MTM5LCJpYXQiOjE3NjE4MzY4MzksImp0aSI6IjY5YzZhMWI3NzhkOTQyNDliMjEzM2ViNmI1NWE1NTk2IiwidXNlcl9pZCI6IjEiLCJlbWFpbCI6ImFiaGlAdGVzdC5jb20iLCJyb2xlIjoiTUFOQUdFUiIsIm5hbWUiOiJBYmhpc2hlayBQcmFqYXBhdGkifQ.qbcJntp7qFKrgMGDvL_9CxgbFNDjd8VU5sU0Alt5d4w'
# http POST http://127.0.0.1:8000/api/token/refresh/ refresh='"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoicmVmcmVzaCIsImV4cCI6MTc2MTkyMzIzOSwiaWF0IjoxNzYxODM2ODM5LCJqdGkiOiJhMTJjMmU1ODc4NTA0ODdmOGNjYWQwNGE3NjEyN2NjMyIsInVzZXJfaWQiOiIxIiwiZW1haWwiOiJhYmhpQHRlc3QuY29tIiwicm9sZSI6Ik1BTkFHRVIiLCJuYW1lIjoiQWJoaXNoZWsgUHJhamFwYXRpIn0.uYeNwxP6EXR3JPHDZwZR01_XlNeCyl4gyY2trKKIGWo'