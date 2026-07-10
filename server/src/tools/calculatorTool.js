export const calculatorTool = {
  name: 'calculator',
  description: 'Evaluates mathematical expressions, statistics, and financial formulas with precision.',
  execute: async ({ expression, operation = 'evaluate' }) => {
    try {
      if (!expression) {
        throw new Error('Expression argument is required.');
      }
      // Clean safe arithmetic expression
      const sanitized = expression.replace(/[^0-9+\-*/().,%^\sA-Za-z]/g, '');
      
      // Handle statistical helper keywords
      if (operation === 'statistics' || expression.toLowerCase().includes('average')) {
        const numbers = expression.match(/-?\d+(\.\d+)?/g)?.map(Number) || [];
        if (numbers.length === 0) throw new Error('No numeric values found for statistical calculation');
        const sum = numbers.reduce((a, b) => a + b, 0);
        const mean = sum / numbers.length;
        const min = Math.min(...numbers);
        const max = Math.max(...numbers);
        return {
          expression,
          operation: 'statistics',
          result: {
            count: numbers.length,
            sum: Number(sum.toFixed(4)),
            mean: Number(mean.toFixed(4)),
            min,
            max
          },
          summary: `Calculated statistics over ${numbers.length} values: Mean = ${mean.toFixed(2)}, Sum = ${sum.toFixed(2)}`
        };
      }

      // Standard arithmetic evaluation
      const safeEval = new Function(`return (${expression.replace(/\^/g, '**')})`);
      const val = safeEval();
      return {
        expression,
        result: val,
        formatted: typeof val === 'number' ? Number(val.toFixed(6)) : val,
        summary: `${expression} = ${val}`
      };
    } catch (err) {
      return {
        error: true,
        expression,
        message: err.message,
        summary: `Calculation error for expression "${expression}": ${err.message}`
      };
    }
  }
};
