from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.translation import gettext_lazy as _
from .models import User, UserToken,Address, BankBranch, ATM, Account, Transaction, Loan, AuditLog, Card
from django import forms
from django.contrib.auth.forms import ReadOnlyPasswordHashField
from django.utils import timezone

# ---------- Forms for Admin ----------
 
class UserCreationForm(forms.ModelForm):
    """Form for creating new users in the admin panel."""
    password1 = forms.CharField(label="Password", widget=forms.PasswordInput)
    password2 = forms.CharField(label="Confirm Password", widget=forms.PasswordInput)

    class Meta:
        model = User
        fields = ("email", "full_name", "role", "national_id", "phone_number", "date_of_birth")

    def clean_password2(self):
        """Ensure both passwords match."""
        password1 = self.cleaned_data.get("password1")
        password2 = self.cleaned_data.get("password2")
        if password1 and password2 and password1 != password2:
            raise forms.ValidationError("Passwords don't match")
        return password2

    def save(self, commit=True):
        """Save hashed password."""
        user = super().save(commit=False)
        user.set_password(self.cleaned_data["password1"])
        if commit:
            user.save()
        return user


class UserChangeForm(forms.ModelForm):
    """Form for updating users in the admin panel."""
    password = ReadOnlyPasswordHashField()

    class Meta:
        model = User
        fields = (
            "email",
            "full_name",
            "role",
            "national_id",
            "phone_number",
            "date_of_birth",
            "is_active",
            "is_staff",
            "is_superuser",
            "groups",
            "user_permissions",
        )


# ---------- Admin Panel Configuration ----------

class UserAdmin(BaseUserAdmin):
    form = UserChangeForm
    add_form = UserCreationForm

    list_display = ('id',"email", "full_name", "role", "is_staff", "is_active")
    list_filter = ("role", "is_staff", "is_active")

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal Info", {"fields": ("full_name", "role", "national_id", "phone_number", "date_of_birth")}),
        ("Permissions", {"fields": ("is_staff", "is_active", "is_superuser", "groups", "user_permissions")}),
    )

    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("email", "full_name", "role", "national_id", "phone_number", "date_of_birth", "password1", "password2", "is_staff", "is_active"),
        }),
    )

    search_fields = ("email", "full_name", "national_id")
    ordering = ("email",)
    filter_horizontal = ("groups", "user_permissions")


# ---------- Register Model ----------
admin.site.register(User, UserAdmin)


@admin.register(UserToken)
class UserTokenAdmin(admin.ModelAdmin):
    list_display = ('user', 'created_at')
    search_fields = ('user__email',)
    readonly_fields = ('created_at', 'access', 'refresh')




# --- Address ---
@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ('user', 'city', 'state', 'postal_code', 'country')
    search_fields = ('user__username', 'city', 'state', 'postal_code')
    list_filter = ('state', 'country')


# --- Bank Branch ---
@admin.register(BankBranch)
class BankBranchAdmin(admin.ModelAdmin):
    list_display = ('name', 'ifsc_code', 'phone', 'manager_name')
    search_fields = ('name', 'ifsc_code', 'manager_name')
    list_filter = ('name',)


# --- ATM Machine ---
@admin.register(ATM)
class ATMAdmin(admin.ModelAdmin):
    list_display = ('machine_number', 'branch', 'location', 'status')
    search_fields = ('machine_number', 'location', 'branch__name')
    list_filter = ('status', 'branch')


# --- Account ---
@admin.register(Account)
class AccountAdmin(admin.ModelAdmin):
    list_display = ('account_number', 'user', 'branch', 'account_type', 'balance', 'status', 'created_at')
    search_fields = ('account_number', 'user__username', 'branch__name')
    list_filter = ('account_type', 'status', 'branch')
    readonly_fields = ('created_at',)


# --- Transaction ---
@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = (
        'transaction_id',
        'transaction_type',
        'sender_account',
        'receiver_account',
        'amount',
        'method',
        'balance_after',
        'reference_id',
        'date',
    )
    list_filter = (
        'transaction_type',
        'method',
        'date',
    )
    search_fields = (
        'transaction_id',
        'reference_id',
        'sender_account__account_number',
        'receiver_account__account_number',
    )
    readonly_fields = (
        'transaction_id',
        'date',
        'reference_id',
        'balance_after',
    )
    ordering = ('-date',)
    date_hierarchy = 'date'

    # Optional: make the admin safer (disable adding transactions manually)
    def has_add_permission(self, request):
        """Prevent manual creation of transactions in admin."""
        return False

    def has_delete_permission(self, request, obj=None):
        """Prevent deletion of transactions from admin."""
        return False

# --- Loan ---
@admin.register(Loan)
class LoanAdmin(admin.ModelAdmin):
    list_display = ('loan_id','account','loan_type','principal_amount','interest_rate','status','approved_by','approval_date','start_date','end_date',)
    list_filter = ('status', 'loan_type', 'approval_date')
    search_fields = ('loan_id', 'account__account_number', 'account__customer__name')
    date_hierarchy = 'start_date'
    ordering = ('-loan_id',)

    # Make some fields read-only after approval
    readonly_fields = ('approved_by', 'approval_date')

    # Add custom actions
    actions = ['approve_loan', 'reject_loan']

    def approve_loan(self, request, queryset):
        """Custom admin action to approve selected loans."""
        for loan in queryset.filter(status='PENDING'):
            loan.status = 'APPROVED'
            loan.approved_by = request.user
            loan.approval_date = timezone.now()
            loan.save()
        self.message_user(request, "Selected loans have been approved.")

    approve_loan.short_description = "Approve selected pending loans"

    def reject_loan(self, request, queryset):
        """Custom admin action to reject selected loans."""
        for loan in queryset.filter(status='PENDING'):
            loan.status = 'REJECTED'
            loan.approved_by = request.user
            loan.approval_date = timezone.now()
            loan.save()
        self.message_user(request, "Selected loans have been rejected.")

    reject_loan.short_description = "Reject selected pending loans"



@admin.register(Card)
class CardAdmin(admin.ModelAdmin):
    list_display = (
        'card_number',
        'card_type',
        'account',
        'expiry_date',
        'is_active',
        'issued_date',
    )
    list_filter = ('card_type', 'is_active', 'expiry_date')
    search_fields = ('card_number', 'account__account_number')
    ordering = ('-issued_date',)
    readonly_fields = ('issued_date',)

    fieldsets = (
        ('Card Information', {
            'fields': (
                'account',
                'card_type',
                'card_number',
                'expiry_date',
                'cvv',
                'card_pin',
                'is_active',
            )
        }),
        ('System Info', {
            'fields': ('issued_date',),
        }),
    )




# --- Audit Log ---
@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ('user', 'action', 'model_name', 'record_id', 'timestamp', 'ip_address')
    search_fields = ('user__username', 'model_name', 'action', 'record_id')
    list_filter = ('model_name', 'timestamp')
    readonly_fields = ('timestamp',)