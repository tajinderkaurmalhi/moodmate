import { Line } from "react-chartjs-2";

export default function Charts({ data }) {
  return (
    <Line
      data={{
        labels: data.map(d => d.date),
        datasets: [
          {
            label: "Energy Level",
            data: data.map(d => d.energyLevel)
          }
        ]
      }}
    />
  );
}
