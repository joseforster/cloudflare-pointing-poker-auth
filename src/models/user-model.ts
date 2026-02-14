export class UserModel {
    id: string;
    username: string;

    constructor(id: string, username: string) {
        this.id = id;
        this.username = username;
    }

    toJSON() {
        return {
            id: this.id,
            username: this.username
        };
    }
}