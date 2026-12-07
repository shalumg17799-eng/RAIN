# ULTRA/app is vendored here

This folder is a frozen snapshot of `app/` from the shared ULTRA platform repo
(`https://github.com/venkatradiant/ultra`), branch `rain-integration`, commit
`3e34291025d6fab11eedc48499ad9554f678e033`.

It is committed directly into this repo (not a git submodule, not a separate
clone) so that cloning this one branch is enough to build and run the whole
RAIN x ULTRA stack -- no access to the ULTRA repo is required.

Only `app/` was vendored: the rest of the ULTRA platform repo (shared skills,
docs, other clients' code) is not needed to run RAIN and was left out.

## If ULTRA's platform code changes upstream

This copy does not update automatically. To pull in a newer version of
`app/` from upstream:

1. Clone `https://github.com/venkatradiant/ultra.git` separately (requires
   access to that repo) and check out the branch/commit you want to bring in.
2. Diff its `app/` folder against this one; carry over the changes you want,
   being careful not to lose RAIN-specific additions that live only here
   (`Dockerfile`, `nginx.conf`, and `src/markets/sled/clients/rain/*`).
3. Commit the result to this repo as a normal change.

There is currently no automated sync between the two repos.
