import gradient from 'gradient-string';

const RawTags = {
  System: { colors: ['#66FF66', '#00CC66'] },

  Server: { colors: ['#fbff00', '#fdbe00'] },
  RouteImporter: { colors: ['#66FF66', '#00CC66'] },
  RouteRegister: { colors: ['#66FF66', '#00CC66'] },

  CommandImporter: { colors: ['#66FF66', '#00CC66'] },
  CommandRegister: { colors: ['#66FF66', '#00CC66'] },
  ScrapperImporter: { colors: ['#6699FF', '#3366FF'] },
  ScrapperRegister: { colors: ['#FF9966', '#FF6633'] },
  ScrapperHandler: { colors: ['#CC66FF', '#9933FF'] },
  ScrapperService: { colors: ['#FFCC66', '#FF9933'] },
  AssignmentSubscriber: { colors: ['#7DD3FC', '#38BDF8'] },
  DiscordCommunicationSubscriber: { colors: ['#7DD3FC', '#38BDF8'] },
  AssignmentPublisher: { colors: ['#C4B5FD', '#A78BFA'] },
  AssignmentPoller: { colors: ['#5EEAD4', '#2DD4BF'] },
  Notion: { colors: ['#F9A8D4', '#F472B6'] },
  Database: { colors: ['#FDE68A', '#FBBF24'] },
  Payment: { colors: ['#34D399', '#059669'] },
  Redis: { colors: ['#c81f1f', '#8f0618'] },
  Discord: { colors: ['#647eff', '#3398DB'] },
  Error: { colors: ['#C0382B', '#E84B3C'] },
  Debug: { colors: ['#3398DB', '#2980B9'] },
};

type TagConfig = { colors: string[] };
type RawTagMap = typeof RawTags;

const tags = Object.fromEntries(
  (Object.entries(RawTags) as [keyof RawTagMap, TagConfig][]).map(([key, { colors }]) => {
    const fn = gradient(colors);
    return [key, fn(key)];
  })
) as { [K in keyof RawTagMap]: string };

export default tags;
