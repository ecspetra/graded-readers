export interface SignupFormValues {
	firstName: string
	lastName: string
	email: string
	password: string
	passwordConfirmation: string
	termsAndConditions?: boolean
}

export type SignupRequest = Pick<SignupFormValues, 'firstName' | 'lastName' | 'email' | 'password'>

export interface LoginFormValues {
	email: string
	password: string
}

export interface PasswordFormValues {
	password: string
	passwordConfirmation: string
}

export interface ChangePasswordFormValues {
	currentPassword: string
	password: string
	passwordConfirmation: string
}

export interface EditProfileFormValues {
	firstName: string
	lastName: string
}

export interface AuthUser {
	id: number
	display: string
	email: string
	hasUsablePassword: boolean
}

export interface AuthFlow {
	id: string
	isPending?: boolean
}

export interface AuthResponse {
	status: number
	data: {
		user?: AuthUser
		flows?: AuthFlow[]
	}
	meta?: {
		isAuthenticated: boolean
	}
}

export interface ApiErrorResponse {
	status: number
	errors?: { message: string; code: string; param?: string }[]
}
