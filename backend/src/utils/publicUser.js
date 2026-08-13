export function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    age: user.age,
    gender: user.gender,
    bio: user.bio,
    photoUrl: user.photo_url,
  };
}
