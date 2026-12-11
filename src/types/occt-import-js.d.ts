declare module 'occt-import-js' {
  interface OcctMesh {
    attributes: {
      position: { array: number[] };
      normal?: { array: number[] };
    };
    index: { array: number[] };
  }

  interface OcctImportResult {
    success: boolean;
    meshes: OcctMesh[];
  }

  interface OcctInstance {
    ReadStepFile(buffer: Uint8Array, params: unknown): OcctImportResult;
    ReadIgesFile(buffer: Uint8Array, params: unknown): OcctImportResult;
  }

  export default function occtimportjs(options?: {
    locateFile?: (path: string) => string;
  }): Promise<OcctInstance>;
}