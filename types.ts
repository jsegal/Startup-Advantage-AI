export interface StartupIdea {
  idea: string;
  description: string;
  idealCustomer: string;
  problemSolved: string;
  trainingRequired: string;
  toolsNeeded: string;
  toolSuggestions: string;
  freeAppsPossible: string;
  aiVaHelp: string;
  remote: string;
  licenseInsurance: string;
  howMuchCanYouCharge: string;
  whereToFindCustomers: string;
  firstStep: string;
}

export interface SurveyAnswers {
  interests: string;
  timeCommitment: string;
  technicalFamiliarity: string;
  workStyle: string;
  investmentBudget: string;
}

export interface HelpSurveyAnswers {
  businessDescription: string;
  customerProfile: string;
  biggestChallenge: string;
  incomeGoal: string;
}

export type AppView = 'home' | 'interest' | 'survey' | 'help-survey' | 'results' | 'roadmap';
export type AppMode = 'idea-generation' | 'business-help';

export type RoadmapTab = 'startup' | 'marketing' | 'tools';