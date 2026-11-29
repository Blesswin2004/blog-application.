from django.contrib import admin

from .models import Blog


@admin.register(Blog)
class BlogAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "title",
        "author",
        "created_at",
        "updated_at",
    ]

    search_fields = ["title", "content", "author__username"]
    list_filter = ["created_at"]

    readonly_fields = ["created_at", "updated_at"]