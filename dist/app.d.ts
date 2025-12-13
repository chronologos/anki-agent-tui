interface AppProps {
    onExport: () => Promise<void>;
    onFeedback: (cardId: string, feedback: string) => Promise<void>;
}
export declare function App({ onExport, onFeedback }: AppProps): import("react/jsx-runtime").JSX.Element;
export {};
