# DashLink CarPlay waitlist

The form on `/carplay/#join` writes one document per person to the `carplay_waitlist` collection in the `dashlink-49d23` Firestore project. The site has no server; the browser calls Firestore's REST API directly.

**Until the rule below is deployed, Firestore refuses every submission.** Visitors then see an error with links to send the same details by email or WhatsApp.

## 1. Add the rule

In Firebase console → Firestore Database → Rules, add this block **above** the final `match /{document=**}` block, then publish. It uses the `isAdmin()` function already in that file. Keep the admin UID that is live there. Add the same block to `firestore.rules` in DashLink-HeadUnit and DashLink-Admin, or the next deploy from those will remove it.

```
    // DashLink CarPlay waitlist (website form). Anyone may add an entry; only the admin can read them.
    match /carplay_waitlist/{entryId} {

      function optionalText(d, key, max) {
        return !(key in d) || (d[key] is string && d[key].size() <= max);
      }

      function validEntry() {
        let d = request.resource.data;
        return entryId.matches('^[A-Za-z0-9]{20}$')
            && d.keys().hasOnly(['name', 'email', 'car', 'country', 'headUnit', 'connection', 'createdAt'])
            && d.keys().hasAll(['name', 'email', 'createdAt'])
            && d.name is string && d.name.size() > 0 && d.name.size() <= 80
            && d.email is string && d.email.size() <= 160
            && d.email.matches('^[^@ ]+@[^@ ]+[.][^@ ]+$')
            && optionalText(d, 'car', 80)
            && optionalText(d, 'country', 60)
            && optionalText(d, 'headUnit', 120)
            && optionalText(d, 'connection', 20)
            && d.createdAt == request.time;
      }

      allow create: if validEntry();
      allow read, update, delete: if isAdmin();
    }
```

## 2. Test it

Join once with your own email on the live page. The pass should be stamped "On the list", and the entry should appear in the console.

## 3. Read the list

Firebase console → Firestore Database → Data → `carplay_waitlist`. Sort by `createdAt`.

| Field | Always there | Meaning |
|---|---|---|
| `name`, `email`, `createdAt` | yes | who, and when they joined (server time) |
| `car`, `country`, `headUnit` | no | free text |
| `connection` | yes from the form | `Wireless`, `USB cable` or `Either` |

The same person can appear twice if they join on two devices, so remove duplicate emails before you write to people. Delete an entry when someone asks to leave.

## Spam

The form has a hidden field that catches simple bots, and the rule limits what can be stored. Neither stops someone determined to flood the collection. If that happens, remove the `allow create` line to close the list.
