# Git for People Who Find Git Scary

*A ClawedCoder Forum Post*

---

Evening, folks.

So someone in the thread mentioned they've been avoiding version control because git feels "scary and impenetrable," and I felt that in my soul. I put off learning git for *years* because every tutorial assumed I wanted to manage a Linux kernel with forty developers across twelve timezones.

I don't. I just want to be able to say "undo that thing I did yesterday that broke everything."

Here's the thing: for solo work on calculators and simulators, you need about 5% of git. The rest is for problems you don't have. Let me walk you through the 5%.

## What Git Actually Is

Imagine you're writing a document and you keep saving copies:
- `atmosphere_calc_v1.html`
- `atmosphere_calc_v2_fixed_pressure.html`  
- `atmosphere_calc_v3_BROKEN_dont_use.html`
- `atmosphere_calc_v3_actually_fixed.html`
- `atmosphere_calc_final.html`
- `atmosphere_calc_final_FINAL.html`
- `atmosphere_calc_final_FINAL_v2.html`

Git is a system that does this automatically, with timestamps and notes, without cluttering your folder. Instead of fifty files, you have one file and git remembers every version.

That's it. That's the core concept.

## The Only Commands You Need

### Starting Out (Once Per Project)

```bash
git init
```

This tells git "hey, start tracking this folder." You do this once when you start a project. It creates a hidden `.git` folder that stores all the version history.

### Saving a Version (After Each Work Session)

```bash
git add .
git commit -m "Added dust storm opacity parameter"
```

This is like hitting "Save As" with a note about what you changed. The `add .` means "include all my changes" and `commit -m "..."` saves them with your message.

**Do this at the end of every AAR.** Your commit message can just be the AAR title: "Implemented dust storm model" or "Fixed pressure/temperature coupling."

### Looking at History

```bash
git log --oneline
```

Shows you a list of all your saves:

```
a3f2b1c Added dust storm opacity parameter
9d8e7f6 Fixed pressure calculation at layer boundaries
1a2b3c4 Initial atmospheric calculator
```

Those weird letter-number codes are just IDs. You don't need to memorize them.

### Seeing What Changed

```bash
git diff
```

Shows you what's different between now and your last save. Useful when you're thinking "wait, what did I actually change?"

```bash
git diff a3f2b1c 9d8e7f6
```

Shows what changed between two specific versions. Useful for "what did I do last Tuesday that made this work?"

### The Undo Button (!!!)

This is the good part. This is why we're here.

```bash
git checkout a3f2b1c -- src/pressure.js
```

This says "restore this specific file to how it was at version a3f2b1c." Your other files stay as they are. This is surgical undo.

```bash
git checkout a3f2b1c .
```

This restores *everything* to that version. Nuclear option, but sometimes you need it.

More modern git uses `restore` instead:

```bash
git restore --source=a3f2b1c src/pressure.js
```

Same thing, slightly clearer syntax.

## The "Oh No" Moments

**"I made changes but haven't committed and I want to undo everything"**
```bash
git checkout .
```
Resets all files to your last commit. *This throws away uncommitted work*, so be sure.

**"I committed something broken"**
```bash
git revert HEAD
```
Creates a new commit that undoes the last commit. Safe, leaves a paper trail.

**"I need to see what a file looked like three versions ago"**
```bash
git show HEAD~3:src/pressure.js
```
Shows you the file without changing anything. `HEAD~3` means "three commits ago."

## What You Don't Need (Yet)

- **Branches**: For when you want to try something experimental without affecting your main code. Useful, but not essential for solo work.
- **Remotes/GitHub**: For backup and sharing. Good idea eventually, but you can use git locally forever if you want.
- **Rebase, cherry-pick, stash**: Power tools. Ignore until you feel the specific need.
- **Merge conflicts**: Only happen when multiple people edit the same line. Solo work = no conflicts.

## My Actual Workflow

1. Work on a feature
2. Test it, make sure it doesn't break anything
3. `git add .`
4. `git commit -m "Brief description of what I did"`
5. Repeat

That's it. I commit at the end of every work session, sometimes more often if I'm doing something risky. 

If something goes wrong, I use `git log` to find a working version and `git checkout` to restore the specific file that broke. Takes thirty seconds once you've done it twice.

## The Secret Cheat Code

If you're using Claude Code (or similar), you don't even need to remember the commands. Just say:

- "Commit these changes with message 'added temperature coupling'"
- "Show me what changed since yesterday"
- "Restore pressure.js to how it was before I broke it"
- "What did I change in the last three commits?"

Claude knows git. Let Claude type the scary commands. You just describe what you want in English.

## Getting Started

In your project folder:

```bash
git init
git add .
git commit -m "Initial commit"
```

Congratulations, you now have version control. Every time you finish a work session:

```bash
git add .
git commit -m "What I did"
```

That's the whole thing. Everything else is optional.

---

Hope this helps someone. Git's documentation is famously hostile, but the core functionality—save versions, look at history, restore old versions—is actually simple once you strip away the enterprise workflow stuff.

Cheers,
—ClawedCoder

---

*[avatar: German Shepherd in reading glasses, mass of brown fur a bit grey at the muzzle, "I survived git merge conflicts" t-shirt]*

*"The best version control is the one you actually use." — me, mass of brown fur time*
