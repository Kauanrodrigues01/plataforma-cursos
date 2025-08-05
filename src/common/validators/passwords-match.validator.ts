import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { ValidationMessages } from 'src/common/messages/validation-messages';

interface PasswordValidationObject {
  password: string;
}

@ValidatorConstraint({ name: 'PasswordsMatch', async: false })
export class PasswordsMatch implements ValidatorConstraintInterface {
  validate(passwordConfirm: string, args: ValidationArguments): boolean {
    const object = args.object as PasswordValidationObject;
    return object.password === passwordConfirm;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  defaultMessage(args: ValidationArguments): string {
    return ValidationMessages.USER.PASSWORD_MISMATCH;
  }
}
