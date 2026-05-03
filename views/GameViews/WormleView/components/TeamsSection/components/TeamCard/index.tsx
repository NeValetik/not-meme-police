import { FC } from "react";

const TeamCard:FC<Team> = ({id, color, score, membersIds}) => {
  return (
    <div className="p-4 border">
      <h3>Team Name</h3>
      <p>Score: {score}</p>
      <p>Members: {membersIds.length}</p>
      <div className="flex flex-wrap gap-2">
        {membersIds.map((memberId) => (
          <div key={memberId} className="w-6 h-6 rounded-full bg-gray-300"></div>
        ))}
      </div>
    </div>
  )
}

export default TeamCard;