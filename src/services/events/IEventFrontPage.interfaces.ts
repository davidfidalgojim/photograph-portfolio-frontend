export type EventFrontPageSelection =
    | {
          type: "existing";

          imageId: number;
      }
    | {
          type: "new";
          fileIndex: number;
      }
    | null;
