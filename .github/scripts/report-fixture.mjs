// Reads the numbers back out of the private report page.
export async function reportData(response){
  const html=await response.text();
  return {html,data:JSON.parse(html.match(/<script type="application\/json" id="report-data">([^<]*)<\/script>/)[1])};
}
