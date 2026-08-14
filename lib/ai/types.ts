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
  hasRoles: boolean;
}

export interface FunctionalRequirement {
  id: string;
  statement: string;
  acceptance: string[];
  priority: "P1" | "P2" | "P3";
}

export interface DataEntity {
  entity: string;
  keyFields: string;
  access: string;
}

export interface Milestone {
  name: string;
  goal: string;
  items: string[];
}

export interface PrdDocument {
  title: string;
  summary: string;
  problem: string;
  targetUsers: string[];
  successMetrics: string[];
  functionalRequirements: FunctionalRequirement[];
  dataModel: DataEntity[];
  nonFunctional: {
    performance: string[];
    security: string[];
    privacy: string;
  };
  accessibility: string[];
  milestones: Milestone[];
  openQuestions: string[];
  nonGoals: string[];
  demoMode: boolean;
}

export interface ClarifyResult {
  ready: boolean;
  question?: string;
}

export interface AiProvider {
  readonly name: string;
  clarify(
    idea: string,
    answers: string[],
    documentContext?: string,
  ): Promise<ClarifyResult>;
  generatePrd(
    idea: string,
    answers: string[],
    toggles: SecurityToggles,
    documentContext?: string,
  ): Promise<PrdDocument>;
}
