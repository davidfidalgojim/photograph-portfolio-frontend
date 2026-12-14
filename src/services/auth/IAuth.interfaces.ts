export interface IRole {
    id: string;
    name: string;
}

export interface IUser {
    id: string;
    name: string;
    surname: string;
    username: string;
    email: string;
    roles: IRole[];

    isUpmLinked: boolean;
    upmId?: string | null;
    upmEmail?: string | null;

    isEmailVerified: boolean;
    isActive: boolean;
    mustChangePassword: boolean;
    isProfileCompleted: boolean;

    githubConnection?: IGithubConnection | null;

    createdAt: string;
    updatedAt: string;
}

export interface ILoginRequest {
    username: string;
    password: string;
    rememberMe: boolean;
}

export interface IGithubConnection {
    id: string;
    userId: string;
    githubUserId: string;
    githubUsername: string;
    githubAvatarUrl?: string | null;
    scope?: string | null;
    tokenType?: string | null;
    connectedAt: string;
    updatedAt: string;
}

export interface ICodebergConnection {
    id: string;
    userId: string;
    codebergUserId: string;
    codebergUsername: string;
    codebergAvatarUrl?: string | null;
    scope?: string | null;
    tokenType?: string | null;
    connectedAt: string;
    updatedAt: string;
}

export interface IRegisterRequest {
    name: string;
    surname: string;
    username: string;
    email: string;
    password: string;
    repeatPassword: string;
    acceptedTerms: boolean;
}

export interface IAuthResponse {
    user: IUser;
    accessToken: string;
    refreshToken: string;
}
