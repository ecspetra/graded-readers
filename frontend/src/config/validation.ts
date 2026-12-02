import * as Yup from 'yup'

export const PASSWORD_MIN_LENGTH = 8

const REQUIRED_MESSAGE = 'This field is required'

export const requiredString = () => Yup.string().trim().required(REQUIRED_MESSAGE)

export const emailField = () =>
	Yup.string().trim().email('Please enter a valid email').required(REQUIRED_MESSAGE)

export const passwordField = () =>
	Yup.string()
		.min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
		.required(REQUIRED_MESSAGE)

export const passwordConfirmationField = (passwordField = 'password') =>
	Yup.string()
		.oneOf([Yup.ref(passwordField)], 'Passwords do not match')
		.required(REQUIRED_MESSAGE)
