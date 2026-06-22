from rest_framework_simplejwt.tokens import RefreshToken


def access_token_for(user) -> str:
    return str(RefreshToken.for_user(user).access_token)
