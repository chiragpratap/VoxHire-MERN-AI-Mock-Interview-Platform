
export async function me(req, res) {
  try {
    return res.status(200).json({
      user: {
        id: req.user.id,
        clerkId: req.user.clerkId
      }
    });

  } catch (error) {
    console.error('Get current user error:', error);

    return res.status(500).json({
      message: 'Unable to fetch current user'
    });
  }
}
