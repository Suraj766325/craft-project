import { useSelector } from "react-redux";
import StatusBadge from "../components/StatusBadge.jsx";

export default function Profile() {
  const { user } = useSelector((state) => state.auth);
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div><p className="text-xs font-bold uppercase text-turmeric">Profile</p><h2 className="text-3xl font-black text-ink">{user.fullName}</h2></div>
      <section className="panel p-6">
        <div className="flex items-start gap-5">
          <img src={user.profilePhoto || `https://api.dicebear.com/9.x/initials/svg?seed=${user.fullName}`} alt="" className="h-24 w-24 rounded-md object-cover" />
          <div className="space-y-2">
            <StatusBadge status={user.verificationStatus} />
            <p className="font-bold">{user.username} · {user.role}</p>
            <p className="text-sm text-stone-500">{user.location?.village || user.location?.city}, {user.location?.state}</p>
            {user.role === "SELLER" && <p className="text-sm text-stone-600">{user.artisanDetails?.craftCategory} · {user.artisanDetails?.craftType} · {user.artisanDetails?.yearsOfExperience} years</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
