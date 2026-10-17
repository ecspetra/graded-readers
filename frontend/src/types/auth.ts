export interface SignupFormValues {
	firstName: string
	lastName: string
	email: string
	password: string
	passwordConfirmation: string
	termsAndConditions?: boolean
}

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
	email: string
}

export interface Profile {
	id: number
	firstName: string
	lastName: string
}

// Ответы django-allauth headless (ключи уже переведены в camelCase, см. api/axios.ts)
// Спецификация: http://localhost:8000/_allauth/openapi.html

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
