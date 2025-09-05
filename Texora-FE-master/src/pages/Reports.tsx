import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function Reports({ recs }) {
  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Reports</h1>
      <div className="bg-white rounded-xl p-4 shadow">
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={recs}
            margin={{ top: 20, right: 20, left: 20, bottom: 80 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="fabric" angle={-30} textAnchor="end" interval={0} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="score" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
