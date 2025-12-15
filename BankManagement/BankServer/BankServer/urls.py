
from django.contrib import admin
from django.urls import path,include

urlpatterns = [
    path('admin/', admin.site.urls),
    path("api/",include("Api.urls")),
    path("teller/",include("TellerApi.urls")),
    path("manager/",include("ManagerApi.urls")),
    path("customer/",include("CustomerApi.urls")),
]
