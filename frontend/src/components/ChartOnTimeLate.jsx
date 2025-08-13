import React from 'react'
import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
ChartJS.register(ArcElement, Tooltip, Legend)
export default function ChartOnTimeLate({onTime, late}){
  const data = { labels: ['On time','Late'], datasets:[{data:[onTime,late]}] }
  return <Doughnut data={data} />
}
