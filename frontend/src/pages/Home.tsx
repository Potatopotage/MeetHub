import HeaderLayout from '../layout/HeaderLayout';
import HomeSidebar from '../components/home/HomeSidebar';
import MeetingList from '../components/home/MeetingList';

const Home = () => {
  return (
    <HeaderLayout>
      <div className="flex w-full h-full">
        <HomeSidebar />
        <MeetingList />
      </div>
    </HeaderLayout>
  );
};

export default Home;
