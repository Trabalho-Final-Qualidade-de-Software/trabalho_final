export interface UserProps {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export class User {
  constructor(private readonly props: UserProps) {}

  get id(): number {
    return this.props.id;
  }

  get email(): string {
    return this.props.email;
  }

  get passwordHash(): string {
    return this.props.passwordHash;
  }

  toPublic(): PublicUser {
    const { id, name, email, createdAt } = this.props;
    return { id, name, email, createdAt };
  }
}
