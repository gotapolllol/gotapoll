//src/components/poll/FormatNumber.jsx


const FormatNumber = ({ number = 0 }) => {
  const value = Number(number) || 0;
  const abs = Math.abs(value);

  const format = (num) => num.toFixed(2);

  if (abs >= 1_000_000_000) {
    return <>{format(value / 1_000_000_000)}B</>;
  }

  if (abs >= 1_000_000) {
    return <>{format(value / 1_000_000)}M</>;
  }

  if (abs >= 1_000) {
    return <>{format(value / 1_000)}K</>;
  }

  return <>{value.toLocaleString("en-US")}</>;
};

export default FormatNumber;

