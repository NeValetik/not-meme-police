const getTeams = async (game: string, room: string) => {
  const response = await fetch(`/api/games/${game}/${room}/teams`);
  const data = await response.json();
  return data;
}

export default getTeams;