export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface SecurityToggles {
  hasLogin: boolean;
  hasPersonalData: boolean;
  hasPayments: boolean;
  hasFileUploads: boolean;
}

export interface UserStory {
  role: string;
  want: string;
  soThat: string;
  priority: "P1" | "P2" | "P3";
}

export interface PrdDocument {
  title: string;
  summary: string;
  problem: string;
  targetUsers: string[];
  userStories: UserStory[];
  moscow: {
    must: string[];
    should: string[];
    could: string[];
    wont: string[];
  };
  dataAndPrivacy: string;
  securityNotes: string[];
  nonGoals: string[];
  demoMode: boolean;
}

export interface ClarifyResult {
  ready: boolean;
  question?: string;
}

export interface AiProvider {
  readonly name: string;
  clarify(idea: string, answers: string[]): Promise<ClarifyResult>;
  generatePrd(
    idea: string,
    answers: string[],
    toggles: SecurityToggles,
  ): Promise<PrdDocument>;
}
