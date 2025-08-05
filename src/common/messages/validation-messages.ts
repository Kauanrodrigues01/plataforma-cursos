export const ValidationMessages = {
  // Geral - validações comuns
  REQUIRED: (field: string) => `O campo ${field} é obrigatório.`,
  EMAIL_INVALID: 'O email informado não é válido.',
  INVALID_TYPE: (field: string, type: string) =>
    `O campo ${field} deve ser do tipo ${type}.`,
  MIN_LENGTH: (field: string, length: number) =>
    `O campo ${field} deve ter pelo menos ${length} caracteres.`,
  MAX_LENGTH: (field: string, length: number) =>
    `O campo ${field} deve ter no máximo ${length} caracteres.`,
  INVALID_ENUM: (field: string, values: string[]) =>
    `O campo ${field} só pode ter um dos seguintes valores: ${values.join(', ')}`,

  // Usuário (User)
  USER: {
    NOT_FOUND: (id: number | string) =>
      `Usuário com o ID ${id} não encontrado.`,
    CURRENT_PASSWORD_INCORRECT: 'Senha atual incorreta.',
    ACCOUNT_DISABLED:
      'Sua conta foi desativada. Entre em contato com o suporte caso necessário.',
    PASSWORD_MISMATCH: 'As senhas não coincidem.',
    EMAIL_ALREADY_EXISTS: 'Já existe um usuário com este email.',
  },

  // Imagem (Image)
  IMAGE: {
    INVALID_FILE: 'Arquivo inválido ou não enviado.',
    INVALID_FORMAT: 'O arquivo enviado não é uma imagem válida.',
    MAX_SIZE: (maxSize: number = 5) =>
      `A imagem deve ter no máximo ${maxSize}MB.`,
  },

  // Autenticação (Auth)
  AUTH: {
    EMAIL_INVALID: 'O email informado não é válido.',
    PASSWORD_REQUIRED: 'A senha é obrigatória.',
  },
};
