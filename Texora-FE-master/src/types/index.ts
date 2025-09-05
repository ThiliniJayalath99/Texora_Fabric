export interface User {
  id: number;
  name: string;
  email: string;
  gender: string;
  age: number;
  preferences: {
    preferred_fibers: string[];
    preferred_weaves: string[];
  };
}

export interface Feedback {
  id: string;
  message: string;
  recommendations?: Recommendation[];
  preferences?: {
    preferred_fibers: string[];
    preferred_weaves: string[];
  };
  garmentType?: string;
  temperature?: number;
  humidity?: number;
  windSpeed?: number;
  created_at: string;
}

export interface Recommendation {
  fabric: string;
  fiber: string;
  weave: string;
  warmth: number;
  breathability: number;
  sustainability: number;
  
  garment_types: string;
  gsm: number;
  moisture_wicking: number;
  uv_protection: number;
  durability: number;
  comfort: number;
  image_base64?: string;
}

export interface UserState {
  token: string | null;
  user: User | null;
  loading: boolean;
  error: string | null;
}

export interface RecommendationsState {
  recommendations: Recommendation[];
  garmentType: string;
  temperature: number | null;
  humidity: number | null;
  windSpeed: number | null;
}

export interface ConfirmationModalProps {
  isOpen: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}