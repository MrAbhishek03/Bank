from django.db import models
from django.contrib.auth.models import AbstractBaseUser,BaseUserManager,PermissionsMixin
from django.conf import settings
from rest_framework_simplejwt.tokens import RefreshToken
from django.dispatch import receiver
from django.db.models.signals import post_save
from django.utils import timezone
import random
import string
from datetime import datetime

def generate_reference_id():
    """
    Generate a unique transaction reference ID.
    Example: TXN20251030-A1B2C3D4E5
    """
    prefix = "TXN"
    date_part = datetime.now().strftime("%Y%m%d")
    random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
    return f"{prefix}{date_part}-{random_part}"
# Create your models here.


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("User must have a valid email address")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        return self.create_user(email, password, **extra_fields)


ROLE_CHOICES = [
        ('CUSTOMER', 'Customer'),
        ('TELLER', 'Teller'),
        ('MANAGER', 'Manager'),
        ('AUDITOR', 'Auditor'),
        ('ADMIN', 'Admin'),
    ]
 
class User(AbstractBaseUser, PermissionsMixin):
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='CUSTOMER')
    full_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=15, unique=False)
    date_of_birth = models.DateField(null=True, blank=True)
    national_id = models.CharField(max_length=50, unique=True)  # Aadhaar/SSN etc.
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']
    objects = UserManager()

    def __str__(self):
        return f"{self.full_name} ({self.email})"

class UserToken(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="tokens")
    access = models.TextField(null=True, blank=True)
    refresh = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Token for {self.user.email}"

@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def create_auth_token(sender, instance=None, created=False, **kwargs):
    if created:
        refresh = RefreshToken.for_user(instance)
        UserToken.objects.create(
            user=instance,
            access=str(refresh.access_token),
            refresh=str(refresh)
        )






class Address(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="address")
    street = models.CharField(max_length=150)
    city = models.CharField(max_length=50)
    state = models.CharField(max_length=50)
    postal_code = models.CharField(max_length=10)
    country = models.CharField(max_length=50)
    def __str__(self):
        return f"Address of {self.user.full_name}"

class BankBranch(models.Model):
    branch_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    ifsc_code = models.CharField(max_length=15, unique=True)
    address = models.TextField()
    phone = models.CharField(max_length=15,null=True, blank=True)
    manager_name = models.CharField(max_length=100,null=True, blank=True)
    def __str__(self):
        return f"{self.name} ({self.ifsc_code})"

class ATM(models.Model):
    atm_id = models.AutoField(primary_key=True)
    branch = models.ForeignKey(BankBranch, on_delete=models.CASCADE, related_name="atms")
    location = models.CharField(max_length=200)
    machine_number = models.CharField(max_length=50, unique=True)
    status = models.CharField(max_length=20, choices=[('ACTIVE', 'Active'), ('INACTIVE', 'Inactive')])
    def __str__(self):
        return f"ATM {self.machine_number} at {self.location}"
    
class Account(models.Model):
    account_number = models.CharField(max_length=20, primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="accounts")
    branch = models.ForeignKey(BankBranch, on_delete=models.SET_NULL, null=True)
    account_type = models.CharField(max_length=20, choices=[('SAVINGS', 'Savings'), ('CURRENT', 'Current'), ('FD', 'Fixed Deposit')])
    balance = models.DecimalField(max_digits=15, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=10, choices=[('ACTIVE', 'Active'), ('SUSPENDED','Suspended'),('CLOSED', 'Closed')])
    def __str__(self):
        return f"Account {self.account_number} ({self.account_type})"


class Card(models.Model):
    CARD_TYPES = [
        ('DEBIT', 'Debit Card'),
        ('CREDIT', 'Credit Card'),
        ('ATM', 'ATM Card'),
        ('VIRTUAL', 'Virtual Card'),
    ]

    account = models.ForeignKey('Account', on_delete=models.CASCADE, related_name='cards')
    card_type = models.CharField(max_length=20, choices=CARD_TYPES)
    card_number = models.CharField(max_length=16, unique=True)
    expiry_date = models.DateField()
    cvv = models.CharField(max_length=3)
    card_pin = models.CharField(max_length=6)  # keep encrypted ideally
    is_active = models.BooleanField(default=True)
    issued_date = models.DateField(default=timezone.now)

    def __str__(self):
        return f"{self.card_type} ({self.card_number}) - {self.account.account_number}"



class Transaction(models.Model):
    TRANSACTION_TYPES = [
        ('DEPOSIT', 'Deposit'),
        ('WITHDRAW', 'Withdraw'),
        ('TRANSFER', 'Transfer'),
    ]

    METHODS = [
        ('ATM', 'ATM'),
        ('ONLINE', 'Online'),
        ('CHEQUE', 'Cheque'),
        ('CASH', 'Cash'),
    ]

    transaction_id = models.AutoField(primary_key=True)
    sender_account = models.ForeignKey(
        'Account',
        on_delete=models.CASCADE,
        related_name='sent_transactions',
        null=True, blank=True
    )
    receiver_account = models.ForeignKey(
        'Account',
        on_delete=models.CASCADE,
        related_name='received_transactions',
        null=True, blank=True
    )
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    balance_after = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    transaction_type = models.CharField(max_length=20, choices=TRANSACTION_TYPES)
    method = models.CharField(max_length=20, choices=METHODS)
    reference_id = models.CharField(max_length=50, blank=True, null=True)
    date = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.reference_id:  # only create if empty
            self.reference_id = generate_reference_id()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.transaction_type} - {self.amount} ({self.date})"

 



class Loan(models.Model):
    loan_id = models.AutoField(primary_key=True)
    account = models.ForeignKey('Account', on_delete=models.CASCADE, related_name="loans")
    loan_type = models.CharField(max_length=50)
    principal_amount = models.DecimalField(max_digits=15, decimal_places=2)
    interest_rate = models.DecimalField(max_digits=5, decimal_places=2,default=15.00)  # as percentage
    start_date = models.DateField()
    end_date = models.DateField()
    
    # Loan processing and status
    status = models.CharField(
        max_length=20,
        choices=[
            ('PENDING', 'Pending'),
            ('APPROVED', 'Approved'),
            ('REJECTED', 'Rejected'),
            ('ONGOING', 'Ongoing'),
            ('PAID', 'Paid'),
            ('DEFAULTED', 'Defaulted'),
        ],
        default='PENDING'
    ) 
    
    approved_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_loans',
        help_text="Staff user who approved the loan"
    )
    approval_date = models.DateTimeField(null=True, blank=True)

    
    def __str__(self):
        return f"Loan {self.loan_id} for Account {self.account.account_number}"
    


class AuditLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=100)
    model_name = models.CharField(max_length=100)
    record_id = models.CharField(max_length=50)
    timestamp = models.DateTimeField(auto_now_add=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    details = models.JSONField(null=True, blank=True)
    def __str__(self):
        return f"AuditLog: {self.action} on {self.model_name}({self.record_id}) by {self.user.email if self.user else 'Unknown'}"