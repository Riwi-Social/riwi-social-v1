export interface ProjectMeetingInfo {
  projectId: string;
  projectTitle: string;
  roomName: string;
  meetingRoomUrl: string;
  jitsiDomain: string;
  excalidrawEnabled: boolean;
  participantDisplayName: string;
  participantRole: string;
}

export interface JitsiMeetExternalApiInstance {
  dispose: () => void;
  addListener: (event: string, listener: (...args: unknown[]) => void) => void;
}

export interface JitsiMeetExternalApiConstructor {
  new (
    domain: string,
    options: {
      roomName: string;
      parentNode: HTMLElement;
      width?: string | number;
      height?: string | number;
      userInfo?: {
        displayName?: string;
      };
      configOverwrite?: Record<string, unknown>;
      interfaceConfigOverwrite?: Record<string, unknown>;
    },
  ): JitsiMeetExternalApiInstance;
}

declare global {
  interface Window {
    JitsiMeetExternalAPI?: JitsiMeetExternalApiConstructor;
  }
}
