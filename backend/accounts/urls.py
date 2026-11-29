from django.urls import path

from . import views


urlpatterns = [
    path("csrf/", views.csrf_token, name="csrf_token"),
    path("register/", views.register, name="register"),
    path("login/", views.login, name="login"),
    path("logout/", views.logout, name="logout"),
    path("me/", views.current_user, name="current_user"),
]