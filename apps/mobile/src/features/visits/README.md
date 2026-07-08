# Visits Feature

Handles representative daily planning, visit check-in/out procedures with geolocation verification, signature captures, and synchronization of visits completed offline.

## Structure

- `/components`: VisitScheduler, CheckInButton, SignaturePad, VisitList
- `/hooks`: useVisitSync, useActiveVisit
- `/utils`: distanceCalculator (to check check-in vs clinic coordinates)
