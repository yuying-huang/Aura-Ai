
export type Language = 'en' | 'zh';

export interface AnalysisResult {
  gender: 'male' | 'female';
  archetype: {
    name: string;
    description: string;
  };
  personality: {
    traits: string[]; // Advantages
    weaknesses: string[]; // Flaws/Weaknesses
    summary: string;
  };
  fortunes: {
    career: string;
    love: string;
    wealth: string;
  };
  facialAnalysis: {
    eyeShape: string;
    noseBridge: string;
    jawline: string;
    earType: string;
    element: "Metal" | "Water" | "Wood" | "Fire" | "Earth";
    elementDescription: string;
    threeRegions: string; 
    proportions: {
      threeRegionsScore: string;
      fiveEyesScore: string;
      symmetryScore: number;
      goldenRatioMatch: number;
      benchmarkComparison: {
        pros: string[];
        cons: string[];
        idealDeviation: string; // Description of how it differs from the "Perfect Ratio"
      };
    };
  };
  styleProtocol: {
    groomingOrMakeup: {
      title: string;
      advice: string;
    };
    hair: {
      title: string;
      advice: string;
    };
    fashion: {
      title: string;
      advice: string;
    };
  };
  remedies: {
    itemName: string;
    purpose: string;
    description: string;
    category: "Crystal" | "Wellness" | "Environment" | "Fashion";
  }[];
  guidance: {
    luckyColor: {
      name: string;
      hex: string;
    };
    luckyNumber: string;
    luckyDirection: string;
    developmentAdvice: string;
    improvementAdvice: string;
    lifestyleSuggestion: string;
  };
  prediction: string;
}

export enum AppState {
  IDLE = 'IDLE',
  PERMISSIONS = 'PERMISSIONS',
  SCANNING = 'SCANNING',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}
