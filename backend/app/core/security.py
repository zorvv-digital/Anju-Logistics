from enum import StrEnum


class Role(StrEnum):
    """What each role may do and see is in docs/product/users.md."""

    ADMIN = "admin"
    ACCOUNTANT = "accountant"
    GODOWN = "godown"


# The login method is not chosen yet. The "who is logged in" and "needs this role" checks go here.
