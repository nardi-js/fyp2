# User Onboarding System

## Overview

Sistem onboarding untuk user baru yang memungkinkan mereka untuk:

1. Memilih username yang unik
2. Mendesain character mereka (body type, hair, skin color, outfit)
3. Menjawab pertanyaan untuk skill recommendation

## Flow

### 1. Sign Up / Login

- User sign up atau login pertama kali
- System check `hasCompletedOnboarding` status

### 2. Onboarding (3 Steps)

#### Step 1: Choose Username

- User dapat mengubah username mereka
- Validasi: 3-30 karakter

#### Step 2: Character Design

- **Body Type**: Warrior, Mage, Archer, Knight
- **Hair Style**: Short, Long, Ponytail, Curly, Bald
- **Skin Color**: 6 pilihan warna kulit
- **Outfit**: Basic, Armor, Robe, Casual

#### Step 3: Skill Questions

5 pertanyaan untuk personalisasi:

1. Minat dalam teknologi (Web Dev, Mobile, Data Science, etc.)
2. Bahasa pemrograman yang ingin dipelajari
3. Tujuan belajar (Career, Hobby, Project, Startup)
4. Waktu dedikasi per minggu
5. Level pengalaman (Beginner, Intermediate, Advanced)

### 3. Complete Onboarding

- Data disimpan ke backend
- User profile di-update dengan character dan interests
- `hasCompletedOnboarding` set ke `true`
- Redirect ke dashboard

## Files Modified/Created

### Backend

- `backend/modules/user-personalization/models/User.js` - Added character & onboarding fields
- `backend/modules/user-personalization/services/authService.js` - Added `completeOnboarding` function
- `backend/modules/user-personalization/controllers/authController.js` - Added onboarding endpoint
- `backend/modules/user-personalization/routes/auth.js` - Added POST `/auth/onboarding` route

### Frontend

- `frontend/src/pages/user-personalization/Onboarding.jsx` - Main onboarding component
- `frontend/src/constants/characterOptions.js` - Character customization options
- `frontend/src/services/user-personalization/authService.js` - Added `completeOnboarding` method
- `frontend/src/App.jsx` - Added onboarding route & checks
- `frontend/src/pages/user-personalization/Landing.jsx` - Updated signup/login to redirect to onboarding

## API Endpoints

### POST `/api/auth/onboarding`

Complete user onboarding

**Headers:**

```
Authorization: Bearer <token>
```

**Body:**

```json
{
  "username": "string (optional)",
  "character": {
    "body": "warrior|mage|archer|knight",
    "hair": "short|long|ponytail|curly|bald",
    "skinColor": "#HEX",
    "clothes": "basic|armor|robe|casual"
  },
  "interests": [
    {
      "skill": "JavaScript",
      "rating": 3
    }
  ]
}
```

**Response:**

```json
{
  "success": true,
  "message": "Onboarding completed successfully",
  "data": {
    "user": { ... },
    "token": "new-jwt-token"
  }
}
```

## Database Schema

### User Model Updates

```javascript
{
  // Character Customization
  character: {
    body: String,      // warrior, mage, archer, knight
    hair: String,      // short, long, ponytail, bald, curly
    skinColor: String, // hex color
    clothes: String,   // basic, armor, robe, casual
  },

  // Onboarding Status
  hasCompletedOnboarding: {
    type: Boolean,
    default: false,
  },
}
```

## Usage

### New User Sign Up

1. User signs up → automatically redirected to `/onboarding`
2. User completes 3 steps
3. Data saved to backend
4. Redirected to `/dashboard`

### Existing User Login

1. User logs in
2. If `hasCompletedOnboarding === false` → redirect to `/onboarding`
3. If `hasCompletedOnboarding === true` → redirect to `/dashboard`

### Protected Routes

- `/dashboard` and all child routes require onboarding completion
- User will be redirected to `/onboarding` if not completed

## Future Enhancements

- Add character preview/avatar rendering
- More customization options (eyes, accessories, etc.)
- Skill recommendation algorithm based on answers
- Save progress during onboarding (allow users to come back later)
- Profile page to update character design
