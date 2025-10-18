/* 
列表ssg只生成今日/滚球下的足球，篮球
*/
export default async ({
  params
}: {
  params: Promise<{
    venue: string;
    titleType: string;
    sportId: number;
  }>;
}) => {
  const { venue, titleType, sportId } = await params; //第一个参数venue  第一个参数titleType， 第二个参数sportId，
  console.log(venue, titleType, sportId, '99999999999999');
  return <div>体育列表</div>;
};
export async function generateStaticParams() {
  return [
    {
      venue: 'ob',
      titleType: 'today',
      sportId: '1'
    },
    {
      venue: 'ob',
      titleType: 'today',
      sportId: '2'
    },
    {
      venue: 'ob',
      titleType: 'living',
      sportId: '1'
    },
    {
      venue: 'ob',
      titleType: 'living',
      sportId: '2'
    },

    {
      venue: 'fb',
      titleType: 'today',
      sportId: '1'
    },
    {
      venue: 'fb',
      titleType: 'today',
      sportId: '2'
    },
    {
      venue: 'fb',
      titleType: 'living',
      sportId: '1'
    },
    {
      venue: 'fb',
      titleType: 'living',
      sportId: '2'
    }
  ];
}
