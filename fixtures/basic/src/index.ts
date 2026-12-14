export interface GreetingOptions {
    name: string;
    excited?: boolean;
}

/**
 * Format a greeting message for a given user.
 *
 * @param options Greeting configuration options.
 * @returns Formatted greeting string.
 */
export const formatGreeting = (options: GreetingOptions): string => {
    const { name, excited = false } = options;

    if (excited) {
        return `Hello, ${name}!`;
    }

    return `Hello, ${name}.`;
};
