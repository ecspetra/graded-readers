"""Request bodies of the auth endpoints."""

from __future__ import annotations

from typing import Annotated
from typing import Any

from fastapi import Body
from pydantic import BaseModel
from pydantic import EmailStr
from pydantic import ValidationError

from .responses import invalid_input

# A plain dict, checked by parse_input: FastAPI reports errors of models in the DRF format
JSONBody = Annotated[dict[str, Any], Body()]


class LoginInput(BaseModel):
    email: EmailStr
    password: str


class SignupInput(BaseModel):
    email: EmailStr
    password: str
    first_name: str = ""
    last_name: str = ""


class EmailInput(BaseModel):
    email: EmailStr


class KeyInput(BaseModel):
    key: str


class ResetPasswordInput(BaseModel):
    key: str
    password: str


class ChangePasswordInput(BaseModel):
    current_password: str = ""
    new_password: str


def parse_input[Input: BaseModel](model: type[Input], body: dict[str, Any]) -> Input:
    try:
        return model.model_validate(body)
    except ValidationError as error:
        messages = [(_message(details), str(details["loc"][0])) for details in error.errors()]
        raise invalid_input(messages) from None


def _message(error: dict[str, Any]) -> str:
    if error["type"] == "missing":
        return "This field is required."
    if error["loc"] == ("email",):
        return "Enter a valid email address."
    return error["msg"]
