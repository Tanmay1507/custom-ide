declare module 'http' {
  export interface IncomingMessage {
    statusCode?: number;
    on(event: 'data', listener: (chunk: any) => void): this;
    on(event: 'end', listener: () => void): this;
    on(event: 'error', listener: (err: any) => void): this;
  }
  export interface ClientRequest {
    on(event: 'error', listener: (err: any) => void): this;
    on(event: 'timeout', listener: () => void): this;
    write(data: any): boolean;
    end(): this;
    destroy(): void;
  }
  export function request(url: any, options: any, callback?: (res: IncomingMessage) => void): ClientRequest;
}

declare module 'https' {
  import { IncomingMessage, ClientRequest } from 'http';
  export function request(url: any, options: any, callback?: (res: IncomingMessage) => void): ClientRequest;
}

declare module 'url' {
  export class URL {
    constructor(input: string, base?: string);
    protocol: string;
    hostname: string;
    port: string;
    pathname: string;
  }
}

declare class Buffer {
  static byteLength(string: string, encoding?: string): number;
}
