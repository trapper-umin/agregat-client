# Настройка проекта AGREGAT Frontend

## Установка зависимостей

```bash
npm install
```

Убедитесь, что установлен `axios`:

```bash
npm install axios
```

## Переменные окружения

Создайте файл `.env.local` в корне проекта `agregat.com/`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

## Запуск проекта

### Development режим

```bash
npm run dev
```

Приложение запустится на `http://localhost:5173`

### Production build

```bash
npm run build
npm run preview
```

## API Endpoints

Фронтенд взаимодействует со следующими endpoints:

- `POST /api/v1/auth/register` - Регистрация нового пользователя
- `POST /api/v1/auth/login` - Вход в систему
- `POST /api/v1/auth/logout` - Выход из системы
- `POST /api/v1/auth/refresh` - Обновление токена
- `GET /api/v1/auth/profile` - Получение профиля пользователя

## Структура API

```
agregat.com/src/
├── api/
│   ├── axios.config.ts    # Настройка axios с interceptors
│   └── auth.api.ts         # API методы для авторизации
├── types/
│   └── auth.types.ts       # TypeScript типы и интерфейсы
├── contexts/
│   └── AuthContext.tsx     # React Context для управления авторизацией
└── pages/
    ├── LoginPage.tsx       # Страница входа
    └── RegisterPage.tsx    # Страница регистрации
```

## Особенности реализации

### Автоматическое обновление токена

При получении 401 ошибки, система автоматически пытается обновить access token используя refresh token.

### Хранение данных

Токены и данные пользователя хранятся в localStorage:
- `access_token` - JWT токен доступа
- `refresh_token` - Refresh token для обновления
- `user` - Данные пользователя в JSON формате

### Защита роутов

Используйте `useAuth` hook для проверки авторизации:

```tsx
import { useAuth } from './contexts/AuthContext';

const MyComponent = () => {
  const { isAuthenticated, user } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  return <div>Welcome, {user?.fullName}!</div>;
};
```











